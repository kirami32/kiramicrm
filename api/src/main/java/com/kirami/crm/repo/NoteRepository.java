package com.kirami.crm.repo;

import com.kirami.crm.domain.Note;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NoteRepository extends JpaRepository<Note, String> {

  List<Note> findAllByOrderByPinnedDescUpdatedAtDesc();

  List<Note> findByCompanyId(String companyId);

  void deleteByCompanyId(String companyId);
}
