package com.kirami.crm.web;

import com.kirami.crm.api.CrmMapper;
import com.kirami.crm.api.Dtos;
import com.kirami.crm.repo.ActivityRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/activities")
@RequiredArgsConstructor
@Tag(name = "Aktivite akışı")
public class ActivityController {

  private final ActivityRepository repo;
  private final CrmMapper mapper;

  @GetMapping
  public List<Dtos.ActivityDto> list(@RequestParam(required = false) String companyId) {
    return mapper.toActivityDtos(
        companyId == null ? repo.findAllByOrderByAtDesc() : repo.findByCompanyIdOrderByAtDesc(companyId));
  }

  @PutMapping("/{id}")
  public Dtos.ActivityDto upsert(@PathVariable String id, @Valid @RequestBody Dtos.ActivityDto body) {
    if (!id.equals(body.id())) {
      throw new IllegalArgumentException("Yoldaki id ile gövdedeki id aynı olmalı");
    }
    return mapper.toDto(repo.save(mapper.toEntity(body)));
  }

  @PutMapping("/batch")
  public List<Dtos.ActivityDto> batch(@RequestBody List<Dtos.ActivityDto> body) {
    return mapper.toActivityDtos(repo.saveAll(body.stream().map(mapper::toEntity).toList()));
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable String id) {
    repo.deleteById(id);
  }
}
