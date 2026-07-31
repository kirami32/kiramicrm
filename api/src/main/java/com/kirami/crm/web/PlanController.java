package com.kirami.crm.web;

import com.kirami.crm.api.CrmMapper;
import com.kirami.crm.api.Dtos;
import com.kirami.crm.repo.PlannedVisitRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/plans")
@RequiredArgsConstructor
@Tag(name = "Planlanan ziyaretler")
public class PlanController {

  private final PlannedVisitRepository repo;
  private final CrmMapper mapper;

  @GetMapping
  public List<Dtos.PlannedVisitDto> list(
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
    if (from != null && to != null) {
      return mapper.toPlanDtos(repo.findByDateBetweenOrderByDateAscStartTimeAsc(from, to));
    }
    if (from != null) {
      return mapper.toPlanDtos(repo.findByDateOrderByOrderAscStartTimeAsc(from));
    }
    return mapper.toPlanDtos(repo.findAll());
  }

  @GetMapping("/{id}")
  public Dtos.PlannedVisitDto get(@PathVariable String id) {
    return repo.findById(id)
        .map(mapper::toDto)
        .orElseThrow(() -> new NotFoundException("Planlanan ziyaret", id));
  }

  @PutMapping("/{id}")
  public Dtos.PlannedVisitDto upsert(
      @PathVariable String id, @Valid @RequestBody Dtos.PlannedVisitDto body) {
    if (!id.equals(body.id())) {
      throw new IllegalArgumentException("Yoldaki id ile gövdedeki id aynı olmalı");
    }
    return mapper.toDto(repo.save(mapper.toEntity(body)));
  }

  /** The route planner reorders a whole day at once. */
  @PutMapping("/batch")
  public List<Dtos.PlannedVisitDto> batch(@RequestBody List<Dtos.PlannedVisitDto> body) {
    return mapper.toPlanDtos(repo.saveAll(body.stream().map(mapper::toEntity).toList()));
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable String id) {
    repo.deleteById(id);
  }
}
