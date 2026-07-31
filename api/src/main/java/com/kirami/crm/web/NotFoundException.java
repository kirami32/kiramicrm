package com.kirami.crm.web;

public class NotFoundException extends RuntimeException {

  public NotFoundException(String resource, String id) {
    super("%s bulunamadı: %s".formatted(resource, id));
  }
}
