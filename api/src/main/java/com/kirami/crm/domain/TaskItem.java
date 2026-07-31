package com.kirami.crm.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "tasks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskItem {

  @Id
  @Column(length = 64)
  private String id;

  @Column(nullable = false, length = 1000)
  private String title;

  @Column(length = 64)
  private String companyId;

  private LocalDate dueDate;

  @Enumerated(EnumType.STRING)
  @Column(length = 32)
  private Priority priority;

  private boolean done;

  private Instant createdAt;
  private Instant updatedAt;
  private Instant completedAt;
}
