package load;

import static io.gatling.javaapi.core.CoreDsl.StringBody;
import static io.gatling.javaapi.core.CoreDsl.constantConcurrentUsers;
import static io.gatling.javaapi.core.CoreDsl.details;
import static io.gatling.javaapi.core.CoreDsl.rampConcurrentUsers;
import static io.gatling.javaapi.core.CoreDsl.scenario;
import static io.gatling.javaapi.http.HttpDsl.http;
import static io.gatling.javaapi.http.HttpDsl.status;

import io.gatling.javaapi.core.ScenarioBuilder;
import io.gatling.javaapi.core.Simulation;
import io.gatling.javaapi.http.HttpProtocolBuilder;

import java.time.Duration;
import java.util.Objects;

/**
 * Lasttest „Empfängervorlagen ansehen am Monatsersten“ (PK-117).
 *
 * <p>Steckbrief (load/kontext/steckbrief.yaml, 4 von 4 geklärt):
 * <ul>
 *   <li>ablauf: POST /api/anmeldung → GET /api/empfaengervorlagen</li>
 *   <li>anfragen: Anmeldung über POST /api/anmeldung; jeder virtuelle Nutzer
 *       meldet sich einmal an und bleibt während seines Besuchs angemeldet
 *       (Gatling hält das Sitzungs-Cookie eines Nutzers).</li>
 *   <li>lastmodell: 40 gleichzeitige Nutzer, 5 min halten; jeder Durchlauf geht
 *       den Ablauf einmal durch, die Last zählt Durchläufe. Geschlossenes
 *       Modell: constantConcurrentUsers hält 40 gleichzeitig, indem ein fertiger
 *       Besuch durch einen neuen ersetzt wird.</li>
 *   <li>randbedingungen: QA, der Test liest nur (kein Aufräumen nötig), alle
 *       virtuellen Nutzer melden sich mit demselben Testnutzer an.</li>
 * </ul>
 *
 * <p>Ziel: Antwortzeiten unter einer Sekunde (p95 &lt; 1000 ms) je benanntem
 * Request, höchstens 1 % Fehlantworten.
 */
public class EmpfaengervorlagenAnsehenAmMonatserstenSimulation extends Simulation {

  // Adresse und Testnutzer aus der Umgebung; die PIN ist ein Geheimnis und kommt
  // ausschließlich aus der Umgebung — ohne Wert bricht der Lauf ab, statt mit
  // einem Literal zu laufen (Verwaltung → Umgebungen).
  private static final String BASE_URL =
      Objects.requireNonNullElse(
          System.getenv("BANKING_URL"), "http://online-banking.online-banking:8080");

  private static final String KENNUNG =
      Objects.requireNonNullElse(System.getenv("KUNDE_LAST"), "lasttest-001");

  private static final String PIN =
      Objects.requireNonNull(
          System.getenv("KUNDE_LAST_PIN"),
          "KUNDE_LAST_PIN ist nicht gesetzt: PIN unter Verwaltung → Umgebungen anlegen.");

  private static final String ANMELDUNG_BODY =
      "{\"kennung\":\"" + KENNUNG + "\",\"pin\":\"" + PIN + "\"}";

  // Gatling cacht wie ein Browser; ein wiederholtes GET könnte sonst als 304
  // mit leerem Rumpf zurückkommen. Der Test misst die Antwort des Servers,
  // deshalb ist der Cache aus.
  private final HttpProtocolBuilder httpProtocol =
      http.baseUrl(BASE_URL)
          .disableCaching()
          .acceptHeader("application/json")
          .contentTypeHeader("application/json");

  // Ein Durchlauf = ein Besuch: einmal anmelden, einmal die Empfängervorlagen
  // ansehen, dann ist der Besuch zu Ende. Denkzeit von 2 s steht für das Lesen
  // der Seite; sie ist zugleich die Lesezeit bis zum nächsten Besuch.
  private final ScenarioBuilder szenario =
      scenario("Empfängervorlagen ansehen am Monatsersten")
          .exec(
              http("POST /api/anmeldung")
                  .post("/api/anmeldung")
                  .body(StringBody(ANMELDUNG_BODY).asJson())
                  .check(status().is(200)))
          .exec(
              http("GET /api/empfaengervorlagen")
                  .get("/api/empfaengervorlagen")
                  .check(status().is(200)))
          .pause(Duration.ofSeconds(2));

  {
    setUp(
            szenario.injectClosed(
                // Anstieg auf 40 gleichzeitige Nutzerinnen
                rampConcurrentUsers(0).to(40).during(Duration.ofMinutes(1)),
                // 5 min halten (die Messstrecke aus dem Steckbrief); fertige
                // Besuche werden ersetzt, damit die 40 gleichzeitig bleiben.
                constantConcurrentUsers(40).during(Duration.ofMinutes(5))))
        .protocols(httpProtocol)
        // Der Anstieg zählt nicht zum Haltefenster; die Obergrenze verhindert,
        // dass der Lauf hängen bleibt.
        .maxDuration(Duration.ofMinutes(7))
        .assertions(
            // Ziel des Steckbriefs: Antwortzeiten unter einer Sekunde (p95).
            details("POST /api/anmeldung").responseTime().percentile(95.0).lt(1000),
            details("GET /api/empfaengervorlagen").responseTime().percentile(95.0).lt(1000),
            // Eine schnelle Abweisung darf kein Zeitlimit bestehen: erwartet
            // wird 2xx, also höchstens 1 % Fehlantworten je benanntem Request.
            details("POST /api/anmeldung").failedRequests().percent().lt(1.0),
            details("GET /api/empfaengervorlagen").failedRequests().percent().lt(1.0));
  }
}
