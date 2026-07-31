package com.kirami.crm.domain;

import jakarta.persistence.*;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Append-only feed. Everything a company has ever been through lands here. */
@Entity
@Table(
    name = "activities",
    indexes = {
      @Index(name = "ix_activity_company", columnList = "company_id"),
      @Index(name = "ix_activity_at", columnList = "happened_at")
    })
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Activity {

  @Id
  @Column(length = 64)
  private String id;

  @Column(length = 64)
  private String companyId;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 40)
  private ActivityType type;

  @Column(nullable = false, length = 500)
  private String title;

  @Column(length = 2000)
  private String description;

  /** `at` is reserved in several dialects. */
  @Column(name = "happened_at", nullable = false)
  private Instant at;

  /** Id of the entity that produced this activity, for deep links. */
  @Column(length = 64)
  private String refId;
}
