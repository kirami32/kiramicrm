package com.kirami.crm.config;

import com.kirami.crm.service.CrmService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** An empty CRM tells you nothing, so a fresh database gets the demo dataset. */
@Component
@RequiredArgsConstructor
@Slf4j
public class SeedRunner implements ApplicationRunner {

  private final CrmService service;
  private final ApiProperties properties;

  @Override
  public void run(ApplicationArguments args) {
    if (!properties.seedOnStart()) return;
    service.seedIfEmpty();
    log.info("Demo veri seti hazır — /swagger-ui.html adresinden API'yi gezebilirsin.");
  }
}
