package com.kirami.crm.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** A slot on the calendar. Becomes a {@link VisitReport} once the visit happens. */
@Entity
@Table(name = "planned_visits", indexes = @Index(name = "ix_plan_date", columnList = "visit_day"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlannedVisit {

  @Id
  @Column(length = 64)
  private String id;

  @Column(nullable = false, length = 64)
  private String companyId;

  /** `date` is reserved in several dialects, so the column is named explicitly. */
  @Column(name = "visit_day", nullable = false)
  private LocalDate date;

  @Column(length = 5)
  private String startTime;

  private int durationMinutes;

  @Enumerated(EnumType.STRING)
  @Column(length = 32)
  private VisitPurpose purpose;

  @Column(length = 1000)
  private String note;

  @Enumerated(EnumType.STRING)
  @Column(length = 32)
  private PlanStatus status;

  /** Position within the day, for the route planner. */
  @Column(name = "sort_order")
  private int order;

  @Column(length = 64)
  private String visitReportId;

  private Instant createdAt;
  private Instant updatedAt;
}
