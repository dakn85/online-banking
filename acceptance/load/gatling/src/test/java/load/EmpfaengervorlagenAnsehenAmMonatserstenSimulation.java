package load;

import static io.gatling.javaapi.core.CoreDsl.StringBody;
import static io.gatling.javaapi.core.CoreDsl.details;
import static io.gatling.javaapi.core.CoreDsl.global;
import static io.gatling.javaapi.core.CoreDsl.rampConcurrentUsers;
import static io.gatling.javaapi.core.CoreDsl.constantConcurrentUsers;
import static io.gatling.javaapi.core.CoreDsl.scenario;
import static io.gatling.javaapi.core.CoreDsl.during;
import static io.gatling.javaapi.http.HttpDsl.http;
import static io.gatling.javaapi.http.HttpDsl.status;

import io.gatling.javaapi.core.ChainBuilder;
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
 *       meldet sich einmal an und bleibt angemeldet (Gatling hält die Cookies
 *       eines Nutzers).</li>
 *   <li>lastmodell: 40 gleichzeitige Nutzer, 5 min halten, jeder Durchlauf geht
 *       den Ablauf einmal durch. Geschlossenes Modell.</li>
 *   <li>randbedingungen: QA, der Test liest nur (kein Aufräumen nötig), alle
 *       virtuellen Nutzer melden sich mit demselben Testnutzer an.</li>
 * </ul>
 *
 * <p>Ziel: Antwortzeiten unter einer Sekunde (p95 &lt; 1000 ms).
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

  // Gatling cacht wie ein Browser; ein wiederholtes GET könnte sonst als 304
  // mit leerem Rumpf zurückkommen. Der Test misst die Antwort des Servers,
  // deshalb ist der Cache aus.
  private final HttpProtocolBuilder httpProtocol =
      http.baseUrl(BASE_URL)
          .disableCaching()
          .acceptHeader("application/json")
          .contentTypeHeader("application/json");

  private final ScenarioBuilder szenario =
      scenario("Empfängervorlagen ansehen am Monatsersten")
          // Anmeldung einmal je virtuellem Nutzer; die Sitzung (Cookie) hält in
          // der Session dieses Nutzers über alle Durchläufe (Steckbrief: „jeder
          // virtuelle Nutzer meldet sich einmal an und bleibt angemeldet“).
          .exec(
              http("POST /api/anmeldung")
                  .post("/api/anmeldung")
                  .body(
                      StringBody(
                          "{\"kennung\":\""
                              + KENNUNG
                              + "\",\"pin\":\""
                              + PIN
                              + "\"}"))
                  .asJson()
                  .check(status().is(200)))
          // Durchläufe: jede Nutzerin sieht ihre Empfängervorlagen an; die
          // Denkzeit von 2 s zwischen zwei Durchläufen hält die Last einer
          // geschlossenen Nutzergruppe realistisch (dieselbe Denkzeit wie im
          // bestehenden Lasttest des Projekts). during() beendet die Schleife
          // nach 5 min, damit kein Nutzer über das Lastfenster hinausläuft.
          .during(Duration.ofMinutes(5))
          .on(
              exec(
                      http("GET /api/empfaengervorlagen")
                          .get("/api/empfaengervorlagen")
                          .check(status().is(200)))
                  .pause(Duration.ofSeconds(2)));

  {
    setUp(
            szenario.injectClosed(
                // Anstieg auf 40 gleichzeitige Nutzerinnen
                rampConcurrentUsers(0).to(40).during(Duration.ofMinutes(1)),
                // 5 min halten (die Messstrecke aus dem Steckbrief)
                constantConcurrentUsers(40).during(Duration.ofMinutes(5))))
        .protocols(httpProtocol)
        // Der Anstieg zählt nicht zum Haltefenster; ein Nutzer endet mit seiner
        // Schleife. Die Obergrenze verhindert, dass der Lauf hängen bleibt.
        .maxDuration(Duration.ofMinutes(7))
        .assertions(
            // Ziel des Steckbriefs: Antwortzeiten unter einer Sekunde (p95).
            global().details("POST /api/anmeldung").responseTime().percentile(95.0).lt(1000),
            global().details("GET /api/empfaengervorlagen").responseTime().percentile(95.0).lt(1000),
            // Eine schnelle Abweisung darf kein Zeitlimit bestehen: erwartet
            // wird 2xx, also höchstens 1 % Fehlantworten je benanntem Request.
            global().details("POST /api/anmeldung").failedRequests().percent().lt(1.0),
            global().details("GET /api/empfaengervorlagen").failedRequests().percent().lt(1.0));
  }
}
