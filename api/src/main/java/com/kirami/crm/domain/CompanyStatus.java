package com.kirami.crm.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import java.util.Arrays;

/** Sales pipeline stage. The wire format is the lowercase form the web app uses. */
public enum CompanyStatus {
  LEAD("lead"),
  CONTACTED("contacted"),
  INTERESTED("interested"),
  PROPOSAL("proposal"),
  CUSTOMER("customer"),
  LOST("lost");

  private final String wire;

  CompanyStatus(String wire) {
    this.wire = wire;
  }

  @JsonValue
  public String wire() {
    return wire;
  }

  @JsonCreator
  public static CompanyStatus from(String value) {
    return Arrays.stream(values())
        .filter(s -> s.wire.equalsIgnoreCase(value) || s.name().equalsIgnoreCase(value))
        .findFirst()
        .orElseThrow(() -> new IllegalArgumentException("Bilinmeyen firma durumu: " + value));
  }
}
