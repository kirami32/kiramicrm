package com.kirami.crm.service;

import com.kirami.crm.api.CrmMapper;
import com.kirami.crm.api.Dtos;
import com.kirami.crm.repo.ActivityRepository;
import com.kirami.crm.repo.CompanyRepository;
import com.kirami.crm.repo.NoteRepository;
import com.kirami.crm.repo.PlannedVisitRepository;
import com.kirami.crm.repo.TaskRepository;
import com.kirami.crm.repo.VisitReportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CrmService {

  private final CompanyRepository companies;
  private final VisitReportRepository visits;
  private final PlannedVisitRepository plans;
  private final TaskRepository tasks;
  private final NoteRepository notes;
  private final ActivityRepository activities;
  private final CrmMapper mapper;
  private final DemoDataFactory demoData;

  /** Everything the web app needs to boot, in one round trip. */
  @Transactional(readOnly = true)
  public Dtos.SnapshotDto snapshot() {
    return new Dtos.SnapshotDto(
        mapper.toCompanyDtos(companies.findAllByOrderByUpdatedAtDesc()),
        mapper.toVisitDtos(visits.findAllByOrderByVisitDateDesc()),
        mapper.toPlanDtos(plans.findAll()),
        mapper.toTaskDtos(tasks.findAll()),
        mapper.toNoteDtos(notes.findAllByOrderByPinnedDescUpdatedAtDesc()),
        mapper.toActivityDtos(activities.findAllByOrderByAtDesc()));
  }

  /**
   * Deleting a company takes its history with it — an orphaned visit report is
   * worse than no visit report.
   */
  @Transactional
  public void deleteCompany(String id) {
    visits.deleteByCompanyId(id);
    plans.deleteByCompanyId(id);
    tasks.deleteByCompanyId(id);
    notes.deleteByCompanyId(id);
    activities.deleteByCompanyId(id);
    companies.deleteById(id);
  }

  /** Wipes everything and reseeds the demo dataset. */
  @Transactional
  public Dtos.SnapshotDto reset(Dtos.SnapshotDto replacement) {
    activities.deleteAllInBatch();
    notes.deleteAllInBatch();
    tasks.deleteAllInBatch();
    plans.deleteAllInBatch();
    visits.deleteAllInBatch();
    companies.deleteAllInBatch();

    Dtos.SnapshotDto next = replacement != null ? replacement : demoData.build();

    next.companies().forEach(dto -> companies.save(mapper.toEntity(dto)));
    next.visits().forEach(dto -> visits.save(mapper.toEntity(dto)));
    next.plans().forEach(dto -> plans.save(mapper.toEntity(dto)));
    next.tasks().forEach(dto -> tasks.save(mapper.toEntity(dto)));
    next.notes().forEach(dto -> notes.save(mapper.toEntity(dto)));
    next.activities().forEach(dto -> activities.save(mapper.toEntity(dto)));

    return snapshot();
  }

  /** Seeds the demo dataset the first time the service starts against an empty db. */
  @Transactional
  public void seedIfEmpty() {
    if (companies.count() > 0) return;
    reset(null);
  }
}
