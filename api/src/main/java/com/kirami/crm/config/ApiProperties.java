package com.kirami.crm.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * @param allowedOrigins browsers permitted to call this API — the Vercel
 *     deployment and localhost during development
 * @param seedOnStart fill an empty database with the demo dataset at boot
 */
@ConfigurationProperties(prefix = "kiramicrm")
public record ApiProperties(List<String> allowedOrigins, boolean seedOnStart) {

  public ApiProperties {
    if (allowedOrigins == null || allowedOrigins.isEmpty()) {
      allowedOrigins = List.of("http://localhost:3000");
    }
  }
}
