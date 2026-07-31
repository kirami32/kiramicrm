package com.kirami.crm.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import java.util.Arrays;

public enum VisitPurpose {
  FIRST("first"),
  DISCOVERY("discovery"),
  DEMO("demo"),
  PROPOSAL("proposal"),
  NEGOTIATION("negotiation"),
  FOLLOWUP("followup"),
  SUPPORT("support");

  private final String wire;

  VisitPurpose(String wire) {
    this.wire = wire;
  }

  @JsonValue
  public String wire() {
    return wire;
  }

  @JsonCreator
  public static VisitPurpose from(String value) {
    return Arrays.stream(values())
        .filter(s -> s.wire.equalsIgnoreCase(value) || s.name().equalsIgnoreCase(value))
        .findFirst()
        .orElseThrow(() -> new IllegalArgumentException("Bilinmeyen ziyaret amacı: " + value));
  }
}
