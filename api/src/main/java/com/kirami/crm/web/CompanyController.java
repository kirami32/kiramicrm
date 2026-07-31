package com.kirami.crm.web;

import com.kirami.crm.api.CrmMapper;
import com.kirami.crm.api.Dtos;
import com.kirami.crm.repo.CompanyRepository;
import com.kirami.crm.service.CrmService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/companies")
@RequiredArgsConstructor
@Tag(name = "Firmalar")
public class CompanyController {

  private final CompanyRepository repo;
  private final CrmMapper mapper;
  private final CrmService service;

  @GetMapping
  public List<Dtos.CompanyDto> list() {
    return mapper.toCompanyDtos(repo.findAllByOrderByUpdatedAtDesc());
  }

  @GetMapping("/{id}")
  public Dtos.CompanyDto get(@PathVariable String id) {
    return repo.findById(id).map(mapper::toDto).orElseThrow(() -> new NotFoundException("Firma", id));
  }

  /** Upsert — the client owns the id, so PUT is create and update at once. */
  @PutMapping("/{id}")
  public Dtos.CompanyDto upsert(@PathVariable String id, @Valid @RequestBody Dtos.CompanyDto body) {
    if (!id.equals(body.id())) {
      throw new IllegalArgumentException("Yoldaki id ile gövdedeki id aynı olmalı");
    }
    return mapper.toDto(repo.save(mapper.toEntity(body)));
  }

  @PutMapping("/batch")
  public List<Dtos.CompanyDto> batch(@RequestBody List<Dtos.CompanyDto> body) {
    return mapper.toCompanyDtos(repo.saveAll(body.stream().map(mapper::toEntity).toList()));
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable String id) {
    service.deleteCompany(id);
  }
}
