package com.kirami.crm.domain;

import jakarta.persistence.*;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "notes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Note {

  @Id
  @Column(length = 64)
  private String id;

  @Column(nullable = false)
  private String title;

  @Lob
  @Column(length = 20000)
  private String content;

  @Column(length = 64)
  private String companyId;

  private boolean pinned;

  private Instant createdAt;
  private Instant updatedAt;
}
