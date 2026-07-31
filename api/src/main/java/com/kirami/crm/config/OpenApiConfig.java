package com.kirami.crm.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

  @Bean
  public OpenAPI kiramiCrmOpenApi() {
    return new OpenAPI()
        .info(
            new Info()
                .title("KİRAMİ CRM API")
                .version("1.0.0")
                .description(
                    """
                    Tek kişilik yönetilen BT hizmetleri şirketi için satış CRM'i.
                    Kimlikler istemci tarafında üretilir; bu yüzden tüm yazma işlemleri
                    PUT /api/<kaynak>/{id} biçiminde upsert'tür.
                    """)
                .license(new License().name("MIT")));
  }
}
