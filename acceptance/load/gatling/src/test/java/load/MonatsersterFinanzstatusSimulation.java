package load;

import io.gatling.javaapi.core.*;
import io.gatling.javaapi.http.*;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.IntStream;

import static io.gatling.javaapi.core.CoreDsl.*;
import static io.gatling.javaapi.http.HttpDsl.*;

/**
 * Lasttest „Monatserster Finanzstatus“.
 *
 * Geschlossenes Modell: 200 gleichzeitige Nutzerinnen, 30 s Anstieg, 2 min halten.
 * Jede Nutzerin meldet sich einmal über POST /api/anmeldung an und bleibt über das
 * Sitzungscookie angemeldet; danach wiederholt sie Finanzstatus (GET /api/konten) und
 * Umsätze (GET /api/konten/{iban}/umsaetze) mit 1–2 s Denkzeit.
 * Testkonten lasttest-001 bis lasttest-200, PIN aus dem Zugang LASTTEST_PIN.
 */
public class MonatsersterFinanzstatusSimulation extends Simulation {

  private static final String BASIS_URL =
      Objects.requireNonNullElse(System.getenv("BANKING_URL"), "http://online-banking.online-banking:8080");

  /** PIN darf nicht im Code stehen: fehlt der Zugang, bricht der Lauf ab. */
  private static String pinAusZugang() {
    String pin = System.getenv("LASTTEST_PIN");
    if (pin == null || pin.isBlank()) {
      throw new IllegalStateException(
          "Der Zugang LASTTEST_PIN fehlt. Bitte unter Einstellungen → Zugänge anlegen.");
    }
    return pin;
  }

  private static final String PIN = pinAusZugang();

  /** Testnutzer lasttest-001 bis lasttest-200, eine je gleichzeitiger Nutzerin. */
  private static final List<Map<String, Object>> NUTZER =
      IntStream.rangeClosed(1, 200)
          .mapToObj(i -> Map.<String, Object>of("kennung", String.format("lasttest-%03d", i)))
          .toList();

  private static final FeederBuilder<Object> KUNDINNEN = listFeeder(NUTZER).circular();

  private final HttpProtocolBuilder httpProtokoll =
      http.baseUrl(BASIS_URL)
          // Ein wiederholtes GET darf nicht als 304 aus dem Cache kommen: der Lauf misst echte Antworten.
          .disableCaching()
          .acceptHeader("application/json")
          .contentTypeHeader("application/json")
          .userAgentHeader("Gatling Monatserster Finanzstatus");

  /** Einmal im Setup: Lastdaten zurücksetzen (nur Testbetrieb). */
  private final PopulationBuilder reset =
      scenario("Lastdaten zurücksetzen")
          .exec(
              http("POST /api/test/lasttest/reset")
                  .post("/api/test/lasttest/reset")
                  .check(status().is(204)))
          .injectOpen(atOnceUsers(1));

  private final ChainBuilder anmelden =
      exec(
          http("POST /api/anmeldung")
              .post("/api/anmeldung")
              .body(StringBody("{\"kennung\":\"#{kennung}\",\"pin\":\"" + PIN + "\"}"))
              .check(status().is(200)));

  /** Finanzstatus: Konten der Kundin; die IBAN des Girokontos wird für die Umsätze gemerkt. */
  private final ChainBuilder finanzstatus =
      exec(
          http("GET /api/konten")
              .get("/api/konten")
              .check(status().is(200))
              .check(jsonPath("$.konten[0].iban").optional().saveAs("ibanErstes"))
              .check(jsonPath("$.konten[?(@.art=='Girokonto')].iban").find(0).optional().saveAs("ibanGiro")));

  private final ChainBuilder ibanWaehlen =
      exec(
          session -> {
            String giro = session.contains("ibanGiro") ? session.getString("ibanGiro") : null;
            if (giro != null) {
              return session.set("iban", giro);
            }
            return session.set("iban", session.getString("ibanErstes"));
          });

  private final ChainBuilder umsaetze =
      exec(
          http("GET /api/konten/{iban}/umsaetze")
              .get("/api/konten/#{iban}/umsaetze")
              .check(status().is(200)));

  /** Eine Nutzerin: einmal anmelden, dann den Ablauf wiederholt bis zum Ende des Laufs. */
  private final PopulationBuilder besuch =
      scenario("Monatserster Finanzstatus")
          .feed(KUNDINNEN)
          .exec(anmelden)
          .during(Duration.ofSeconds(120))
          .on(
              exec(finanzstatus)
                  .exec(ibanWaehlen)
                  .exec(umsaetze)
                  .pause(Duration.ofSeconds(1), Duration.ofSeconds(2)))
          .injectClosed(
              rampConcurrentUsers(0).to(200).during(Duration.ofSeconds(30)),
              constantConcurrentUsers(200).during(Duration.ofSeconds(120)));

  {
    setUp(reset.andThen(besuch))
        .protocols(httpProtokoll)
        .maxDuration(Duration.ofSeconds(300))
        .assertions(
            // Der Nutzer am Monatsersten: p95 ≤ 500 ms auf allen Anfragen unter Last.
            details("GET /api/konten").responseTime().percentile(95.0).lt(500),
            details("GET /api/konten/{iban}/umsaetze").responseTime().percentile(95.0).lt(500),
            details("POST /api/anmeldung").responseTime().percentile(95.0).lt(500),
            // Höchstens 0,5 % Fehler.
            details("GET /api/konten").failedRequests().percent().lt(0.5),
            details("GET /api/konten/{iban}/umsaetze").failedRequests().percent().lt(0.5),
            details("POST /api/anmeldung").failedRequests().percent().lt(0.5));
  }
}
