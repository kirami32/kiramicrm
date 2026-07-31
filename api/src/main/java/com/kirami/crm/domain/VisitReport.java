package com.kirami.crm.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** The heart of the product: what actually happened on a visit. */
@Entity
@Table(
    name = "visit_reports",
    indexes = @Index(name = "ix_visit_company", columnList = "company_id"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VisitReport {

  @Id
  @Column(length = 64)
  private String id;

  @Column(nullable = false, length = 64)
  private String companyId;

  @Column(nullable = false)
  private Instant visitDate;

  private int durationMinutes;
  private String metPerson;

  @Enumerated(EnumType.STRING)
  @Column(length = 32)
  private VisitPurpose purpose;

  @Column(length = 4000)
  private String summary;

  @Column(length = 4000)
  private String problems;

  @Column(length = 4000)
  private String opportunities;

  @Column(length = 1000)
  private String nextAction;

  private LocalDate nextVisitDate;

  /** 1–10, how well the visit went. */
  private int score;

  /** 0–100, gut-feel chance of closing. */
  private int probability;

  @Column(length = 4000)
  private String notes;

  private Instant createdAt;
  private Instant updatedAt;
}
