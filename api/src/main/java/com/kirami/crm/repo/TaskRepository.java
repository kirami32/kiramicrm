package com.kirami.crm.repo;

import com.kirami.crm.domain.TaskItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<TaskItem, String> {

  List<TaskItem> findByDoneFalseOrderByDueDateAsc();

  List<TaskItem> findByCompanyId(String companyId);

  void deleteByCompanyId(String companyId);
}
