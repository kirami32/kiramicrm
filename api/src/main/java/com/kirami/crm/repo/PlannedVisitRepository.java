package com.kirami.crm.repo;

import com.kirami.crm.domain.PlannedVisit;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlannedVisitRepository extends JpaRepository<PlannedVisit, String> {

  List<PlannedVisit> findByDateOrderByOrderAscStartTimeAsc(LocalDate date);

  List<PlannedVisit> findByDateBetweenOrderByDateAscStartTimeAsc(LocalDate from, LocalDate to);

  List<PlannedVisit> findByCompanyId(String companyId);

  void deleteByCompanyId(String companyId);
}
