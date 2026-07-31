package com.kirami.crm.repo;

import com.kirami.crm.domain.VisitReport;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VisitReportRepository extends JpaRepository<VisitReport, String> {

  List<VisitReport> findAllByOrderByVisitDateDesc();

  List<VisitReport> findByCompanyIdOrderByVisitDateDesc(String companyId);

  void deleteByCompanyId(String companyId);
}
