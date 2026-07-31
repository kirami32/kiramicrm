package com.kirami.crm.web;

import com.kirami.crm.api.CrmMapper;
import com.kirami.crm.api.Dtos;
import com.kirami.crm.repo.VisitReportRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/visits")
@RequiredArgsConstructor
@Tag(name = "Ziyaret raporları")
public class VisitController {

  private final VisitReportRepository repo;
  private final CrmMapper mapper;

  @GetMapping
  public List<Dtos.VisitReportDto> list(@RequestParam(required = false) String companyId) {
    return mapper.toVisitDtos(
        companyId == null
            ? repo.findAllByOrderByVisitDateDesc()
            : repo.findByCompanyIdOrderByVisitDateDesc(companyId));
  }

  @GetMapping("/{id}")
  public Dtos.VisitReportDto get(@PathVariable String id) {
    return repo.findById(id)
        .map(mapper::toDto)
        .orElseThrow(() -> new NotFoundException("Ziyaret raporu", id));
  }

  @PutMapping("/{id}")
  public Dtos.VisitReportDto upsert(
      @PathVariable String id, @Valid @RequestBody Dtos.VisitReportDto body) {
    if (!id.equals(body.id())) {
      throw new IllegalArgumentException("Yoldaki id ile gövdedeki id aynı olmalı");
    }
    return mapper.toDto(repo.save(mapper.toEntity(body)));
  }

  @PutMapping("/batch")
  public List<Dtos.VisitReportDto> batch(@RequestBody List<Dtos.VisitReportDto> body) {
    return mapper.toVisitDtos(repo.saveAll(body.stream().map(mapper::toEntity).toList()));
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable String id) {
    repo.deleteById(id);
  }
}
