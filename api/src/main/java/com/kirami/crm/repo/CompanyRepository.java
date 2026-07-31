package com.kirami.crm.repo;

import com.kirami.crm.domain.Company;
import com.kirami.crm.domain.CompanyStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, String> {

  List<Company> findAllByOrderByUpdatedAtDesc();

  List<Company> findByStatus(CompanyStatus status);

  long countByStatus(CompanyStatus status);
}
