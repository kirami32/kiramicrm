package com.kirami.crm.domain;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import java.util.Arrays;

public enum ActivityType {
  COMPANY_CREATED("company_created"),
  STATUS_CHANGED("status_changed"),
  VISIT_PLANNED("visit_planned"),
  VISIT_COMPLETED("visit_completed"),
  VISIT_CANCELLED("visit_cancelled"),
  NOTE_ADDED("note_added"),
  TASK_CREATED("task_created"),
  TASK_COMPLETED("task_completed"),
  CALL("call"),
  EMAIL("email");

  private final String wire;

  ActivityType(String wire) {
    this.wire = wire;
  }

  @JsonValue
  public String wire() {
    return wire;
  }

  @JsonCreator
  public static ActivityType from(String value) {
    return Arrays.stream(values())
        .filter(s -> s.wire.equalsIgnoreCase(value) || s.name().equalsIgnoreCase(value))
        .findFirst()
        .orElseThrow(() -> new IllegalArgumentException("Bilinmeyen hareket tipi: " + value));
  }
}
