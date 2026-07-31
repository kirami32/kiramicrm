package com.kirami.crm.web;

import com.kirami.crm.api.CrmMapper;
import com.kirami.crm.api.Dtos;
import com.kirami.crm.repo.TaskRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
@Tag(name = "Görevler")
public class TaskController {

  private final TaskRepository repo;
  private final CrmMapper mapper;

  @GetMapping
  public List<Dtos.TaskItemDto> list(@RequestParam(defaultValue = "false") boolean openOnly) {
    return mapper.toTaskDtos(openOnly ? repo.findByDoneFalseOrderByDueDateAsc() : repo.findAll());
  }

  @GetMapping("/{id}")
  public Dtos.TaskItemDto get(@PathVariable String id) {
    return repo.findById(id).map(mapper::toDto).orElseThrow(() -> new NotFoundException("Görev", id));
  }

  @PutMapping("/{id}")
  public Dtos.TaskItemDto upsert(@PathVariable String id, @Valid @RequestBody Dtos.TaskItemDto body) {
    if (!id.equals(body.id())) {
      throw new IllegalArgumentException("Yoldaki id ile gövdedeki id aynı olmalı");
    }
    return mapper.toDto(repo.save(mapper.toEntity(body)));
  }

  @PutMapping("/batch")
  public List<Dtos.TaskItemDto> batch(@RequestBody List<Dtos.TaskItemDto> body) {
    return mapper.toTaskDtos(repo.saveAll(body.stream().map(mapper::toEntity).toList()));
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable String id) {
    repo.deleteById(id);
  }
}
