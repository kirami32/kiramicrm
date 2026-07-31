package com.kirami.crm.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Ids are assigned by the client, so a visit report written offline keeps its
 * link to the company it belongs to once it syncs.
 */
@Entity
@Table(name = "companies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Company {

  @Id
  @Column(length = 64)
  private String id;

  @Column(nullable = false)
  private String name;

  private String sector;
  private Integer employees;
  private String contactPerson;
  private String phone;
  private String email;

  @Column(length = 512)
  private String address;

  @Column(length = 1024)
  private String mapsUrl;

  @Column(length = 512)
  private String website;

  private String currentProvider;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 32)
  private CompanyStatus status;

  private LocalDate nextVisitAt;

  @Column(length = 4000)
  private String notes;

  @ElementCollection(fetch = FetchType.EAGER)
  @CollectionTable(name = "company_tags", joinColumns = @JoinColumn(name = "company_id"))
  @Column(name = "tag")
  @Builder.Default
  private List<String> tags = new ArrayList<>();

  /** Expected monthly recurring revenue, ₺. */
  @Column(precision = 14, scale = 2)
  private BigDecimal dealValue;

  private Instant createdAt;
  private Instant updatedAt;
}
