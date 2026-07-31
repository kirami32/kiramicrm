package com.kirami.crm.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import java.util.Arrays;

public enum PlanStatus {
  PLANNED("planned"),
  DONE("done"),
  CANCELLED("cancelled");

  private final String wire;

  PlanStatus(String wire) {
    this.wire = wire;
  }

  @JsonValue
  public String wire() {
    return wire;
  }

  @JsonCreator
  public static PlanStatus from(String value) {
    return Arrays.stream(values())
        .filter(s -> s.wire.equalsIgnoreCase(value) || s.name().equalsIgnoreCase(value))
        .findFirst()
        .orElseThrow(() -> new IllegalArgumentException("Bilinmeyen plan durumu: " + value));
  }
}
