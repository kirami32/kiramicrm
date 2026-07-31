package com.kirami.crm.web;

import com.kirami.crm.api.CrmMapper;
import com.kirami.crm.api.Dtos;
import com.kirami.crm.repo.NoteRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
@Tag(name = "Notlar")
public class NoteController {

  private final NoteRepository repo;
  private final CrmMapper mapper;

  @GetMapping
  public List<Dtos.NoteDto> list(@RequestParam(required = false) String companyId) {
    return mapper.toNoteDtos(
        companyId == null ? repo.findAllByOrderByPinnedDescUpdatedAtDesc() : repo.findByCompanyId(companyId));
  }

  @GetMapping("/{id}")
  public Dtos.NoteDto get(@PathVariable String id) {
    return repo.findById(id).map(mapper::toDto).orElseThrow(() -> new NotFoundException("Not", id));
  }

  @PutMapping("/{id}")
  public Dtos.NoteDto upsert(@PathVariable String id, @Valid @RequestBody Dtos.NoteDto body) {
    if (!id.equals(body.id())) {
      throw new IllegalArgumentException("Yoldaki id ile gövdedeki id aynı olmalı");
    }
    return mapper.toDto(repo.save(mapper.toEntity(body)));
  }

  @PutMapping("/batch")
  public List<Dtos.NoteDto> batch(@RequestBody List<Dtos.NoteDto> body) {
    return mapper.toNoteDtos(repo.saveAll(body.stream().map(mapper::toEntity).toList()));
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable String id) {
    repo.deleteById(id);
  }
}
