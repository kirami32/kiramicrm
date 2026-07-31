package com.kirami.crm;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kirami.crm.api.Dtos;
import com.kirami.crm.domain.CompanyStatus;
import com.kirami.crm.service.CrmService;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(
    properties = {
      "spring.datasource.url=jdbc:h2:mem:kiramicrm-test;DB_CLOSE_DELAY=-1",
      "kiramicrm.seed-on-start=false"
    })
class CrmApiTest {

  @Autowired private MockMvc mvc;
  @Autowired private ObjectMapper json;
  @Autowired private CrmService service;

  @BeforeEach
  void reset() {
    service.reset(new Dtos.SnapshotDto(List.of(), List.of(), List.of(), List.of(), List.of(), List.of()));
  }

  private Dtos.CompanyDto sample(String id) {
    return new Dtos.CompanyDto(
        id,
        "Anadolu Metal Sanayi",
        "Üretim",
        145,
        "Kemal Aydın",
        "+90 532 111 22 33",
        "kemal@anadolumetal.com.tr",
        "Ostim, Ankara",
        "https://maps.google.com/?q=ostim",
        "https://anadolumetal.com.tr",
        "Kendi personeli",
        CompanyStatus.INTERESTED,
        LocalDate.now().plusDays(3),
        "Karar verici teknik değil.",
        List.of("ostim", "sıcak"),
        new BigDecimal("24000.00"),
        Instant.parse("2026-07-01T09:00:00Z"),
        Instant.parse("2026-07-20T09:00:00Z"));
  }

  @Test
  void putCreatesThenGetReturnsTheSameCompany() throws Exception {
    mvc.perform(
            put("/api/companies/cmp_001")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(sample("cmp_001"))))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.name").value("Anadolu Metal Sanayi"))
        // Enums travel in the lowercase form the web app uses.
        .andExpect(jsonPath("$.status").value("interested"))
        .andExpect(jsonPath("$.tags[0]").value("ostim"));

    mvc.perform(get("/api/companies/cmp_001"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.employees").value(145))
        .andExpect(jsonPath("$.dealValue").value(24000.00));
  }

  @Test
  void idMismatchBetweenPathAndBodyIsRejected() throws Exception {
    mvc.perform(
            put("/api/companies/cmp_999")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(sample("cmp_001"))))
        .andExpect(status().isBadRequest());
  }

  @Test
  void missingCompanyIsNotFound() throws Exception {
    mvc.perform(get("/api/companies/yok")).andExpect(status().isNotFound());
  }

  @Test
  void deletingACompanyTakesItsHistoryWithIt() throws Exception {
    mvc.perform(
            put("/api/companies/cmp_001")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(sample("cmp_001"))))
        .andExpect(status().isOk());

    Dtos.VisitReportDto visit =
        new Dtos.VisitReportDto(
            "vst_001",
            "cmp_001",
            Instant.parse("2026-07-20T11:00:00Z"),
            45,
            "Kemal Aydın",
            com.kirami.crm.domain.VisitPurpose.DISCOVERY,
            "Sunucu odasını gezdik.",
            "Yedekleme yok.",
            "Yönetilen yedekleme paketi.",
            "Teklifi Cuma gönder.",
            LocalDate.now().plusDays(7),
            8,
            65,
            "",
            Instant.now(),
            Instant.now());

    mvc.perform(
            put("/api/visits/vst_001")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(visit)))
        .andExpect(status().isOk());

    assertThat(service.snapshot().visits()).hasSize(1);

    mvc.perform(delete("/api/companies/cmp_001")).andExpect(status().isNoContent());

    Dtos.SnapshotDto after = service.snapshot();
    assertThat(after.companies()).isEmpty();
    assertThat(after.visits()).as("orphan bırakılmamalı").isEmpty();
  }

  @Test
  void demoResetProducesAWorkableDataset() {
    Dtos.SnapshotDto seeded = service.reset(null);

    assertThat(seeded.companies()).hasSizeGreaterThan(20);
    assertThat(seeded.visits()).isNotEmpty();
    assertThat(seeded.plans()).isNotEmpty();
    assertThat(seeded.companies())
        .as("her aşamadan en az bir firma olmalı")
        .extracting(Dtos.CompanyDto::status)
        .contains(CompanyStatus.LEAD, CompanyStatus.INTERESTED, CompanyStatus.CUSTOMER);
    assertThat(seeded.plans())
        .as("bugüne planlanmış ziyaret olmalı")
        .anyMatch(p -> p.date().equals(LocalDate.now()));
  }

  @Test
  void snapshotEndpointServesEverythingInOneCall() throws Exception {
    service.reset(null);
    mvc.perform(get("/api/snapshot"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.companies").isArray())
        .andExpect(jsonPath("$.visits").isArray())
        .andExpect(jsonPath("$.plans").isArray())
        .andExpect(jsonPath("$.tasks").isArray())
        .andExpect(jsonPath("$.notes").isArray())
        .andExpect(jsonPath("$.activities").isArray());
  }
}
