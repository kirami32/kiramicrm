package com.kirami.crm.web;

import com.kirami.crm.api.Dtos;
import com.kirami.crm.service.CrmService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/snapshot")
@RequiredArgsConstructor
@Tag(name = "Anlık görüntü")
public class SnapshotController {

  private final CrmService service;

  @GetMapping
  @Operation(summary = "Web uygulamasının açılışta ihtiyaç duyduğu her şey, tek istekte")
  public Dtos.SnapshotDto snapshot() {
    return service.snapshot();
  }

  @PostMapping("/reset")
  @Operation(summary = "Tüm veriyi siler; gövde boşsa demo veri setiyle yeniden doldurur")
  public Dtos.SnapshotDto reset(@RequestBody(required = false) Dtos.SnapshotDto replacement) {
    return service.reset(replacement);
  }
}
