package com.kirami.crm.api;

import com.kirami.crm.domain.Activity;
import com.kirami.crm.domain.Company;
import com.kirami.crm.domain.Note;
import com.kirami.crm.domain.PlannedVisit;
import com.kirami.crm.domain.TaskItem;
import com.kirami.crm.domain.VisitReport;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

/** Entity ↔ DTO. Field names line up, so MapStruct writes the whole thing. */
@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface CrmMapper {

  Dtos.CompanyDto toDto(Company entity);

  Company toEntity(Dtos.CompanyDto dto);

  List<Dtos.CompanyDto> toCompanyDtos(List<Company> entities);

  Dtos.VisitReportDto toDto(VisitReport entity);

  VisitReport toEntity(Dtos.VisitReportDto dto);

  List<Dtos.VisitReportDto> toVisitDtos(List<VisitReport> entities);

  Dtos.PlannedVisitDto toDto(PlannedVisit entity);

  PlannedVisit toEntity(Dtos.PlannedVisitDto dto);

  List<Dtos.PlannedVisitDto> toPlanDtos(List<PlannedVisit> entities);

  Dtos.TaskItemDto toDto(TaskItem entity);

  TaskItem toEntity(Dtos.TaskItemDto dto);

  List<Dtos.TaskItemDto> toTaskDtos(List<TaskItem> entities);

  Dtos.NoteDto toDto(Note entity);

  Note toEntity(Dtos.NoteDto dto);

  List<Dtos.NoteDto> toNoteDtos(List<Note> entities);

  Dtos.ActivityDto toDto(Activity entity);

  Activity toEntity(Dtos.ActivityDto dto);

  List<Dtos.ActivityDto> toActivityDtos(List<Activity> entities);
}
