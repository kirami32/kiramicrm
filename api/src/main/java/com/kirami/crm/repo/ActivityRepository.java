package com.kirami.crm.repo;

import com.kirami.crm.domain.Activity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityRepository extends JpaRepository<Activity, String> {

  List<Activity> findAllByOrderByAtDesc();

  List<Activity> findByCompanyIdOrderByAtDesc(String companyId);

  void deleteByCompanyId(String companyId);
}
