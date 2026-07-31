package com.kirami.crm.api;

import com.kirami.crm.domain.ActivityType;
import com.kirami.crm.domain.CompanyStatus;
import com.kirami.crm.domain.PlanStatus;
import com.kirami.crm.domain.Priority;
import com.kirami.crm.domain.VisitPurpose;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/**
 * The wire contract. Field names and types mirror `web/src/lib/types.ts` one
 * for one — the browser sends these objects back unchanged, so the two must
 * stay in step.
 */
public final class Dtos {

  private Dtos() {}

  public record CompanyDto(
      @NotBlank String id,
      @NotBlank String name,
      String sector,
      Integer employees,
      String contactPerson,
      String phone,
      String email,
      String address,
      String mapsUrl,
      String website,
      String currentProvider,
      @NotNull CompanyStatus status,
      LocalDate nextVisitAt,
      String notes,
      List<String> tags,
      BigDecimal dealValue,
      Instant createdAt,
      Instant updatedAt) {}

  public record VisitReportDto(
      @NotBlank String id,
      @NotBlank String companyId,
      @NotNull Instant visitDate,
      int durationMinutes,
      String metPerson,
      VisitPurpose purpose,
      String summary,
      String problems,
      String opportunities,
      String nextAction,
      LocalDate nextVisitDate,
      @Min(1) @Max(10) int score,
      @Min(0) @Max(100) int probability,
      String notes,
      Instant createdAt,
      Instant updatedAt) {}

  public record PlannedVisitDto(
      @NotBlank String id,
      @NotBlank String companyId,
      @NotNull LocalDate date,
      String startTime,
      int durationMinutes,
      VisitPurpose purpose,
      String note,
      PlanStatus status,
      int order,
      String visitReportId,
      Instant createdAt,
      Instant updatedAt) {}

  public record TaskItemDto(
      @NotBlank String id,
      @NotBlank String title,
      String companyId,
      LocalDate dueDate,
      Priority priority,
      boolean done,
      Instant createdAt,
      Instant updatedAt,
      Instant completedAt) {}

  public record NoteDto(
      @NotBlank String id,
      String title,
      String content,
      String companyId,
      boolean pinned,
      Instant createdAt,
      Instant updatedAt) {}

  public record ActivityDto(
      @NotBlank String id,
      String companyId,
      @NotNull ActivityType type,
      String title,
      String description,
      @NotNull Instant at,
      String refId) {}

  /** Everything the web app needs to boot, in a single round trip. */
  public record SnapshotDto(
      List<CompanyDto> companies,
      List<VisitReportDto> visits,
      List<PlannedVisitDto> plans,
      List<TaskItemDto> tasks,
      List<NoteDto> notes,
      List<ActivityDto> activities) {}
}
