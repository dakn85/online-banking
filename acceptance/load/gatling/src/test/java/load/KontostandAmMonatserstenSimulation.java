package load;

import static io.gatling.javaapi.core.CoreDsl.*;
import static io.gatling.javaapi.http.HttpDsl.*;

import io.gatling.javaapi.core.ScenarioBuilder;
import io.gatling.javaapi.core.Simulation;
import io.gatling.javaapi.http.HttpProtocolBuilder;

import java.time.Duration;
import java.util.Objects;

/**
 * Lasttest „Kontostand am Monatsersten“ nach load/kontext/steckbrief.yaml.
 *
 * Ablauf je Kundin: POST /api/anmeldung → GET /api/konten → GET /api/konten/{iban}/umsaetze
 * für das erste Konto, mit 1 s Denkzeit zwischen den Schritten.
 * Offenes Modell: in 30 s von 1 auf 20 neue Kundinnen/s, dann 2 min bei 20/s.
 * Grenzen: p95 je Anfrage unter 500 ms, Serverfehler unter 0,5 % (NFR-003, NFR-004).
 *
 * Adresse und Anmeldedaten kommen aus der Umgebung; die PIN hat keinen Literal-Ersatz.
 */
public class KontostandAmMonatserstenSimulation extends Simulation {

    private static final String BASIS_URL = System.getenv("BANKING_URL");
    private static final String KENNUNG = Objects.requireNonNullElse(System.getenv("LASTTEST_KENNUNG"), "lasttest-001");
    private static final String PIN = System.getenv("LASTTEST_PIN");

    private static final String ANMELDUNG = "Anmeldung";
    private static final String KONTEN = "Konten abrufen";
    private static final String UMSAETZE = "Umsaetze abrufen";

    public KontostandAmMonatserstenSimulation() {
        if (BASIS_URL == null || BASIS_URL.isBlank()) {
            throw new IllegalStateException("BANKING_URL fehlt in der Umgebung");
        }
        if (PIN == null || PIN.isBlank()) {
            throw new IllegalStateException("LASTTEST_PIN fehlt in der Umgebung");
        }

        HttpProtocolBuilder protokoll = http
                .baseUrl(BASIS_URL)
                .disableCaching()
                .acceptHeader("application/json")
                .contentTypeHeader("application/json");

        // Ein Besuch je Kundin: anmelden, Konten abrufen, Umsätze des ersten Kontos ansehen.
        // Die Sitzung hält für den ganzen Besuch; Gatling behält die Cookies.
        ScenarioBuilder besuch = scenario("Kontostand am Monatsersten")
                .exec(http(ANMELDUNG)
                        .post("/api/anmeldung")
                        .body(StringBody("{\"kennung\":\"" + KENNUNG + "\",\"pin\":\"" + PIN + "\"}"))
                        .check(status().is(200)))
                .pause(Duration.ofSeconds(1))
                .exec(http(KONTEN)
                        .get("/api/konten")
                        .check(status().is(200))
                        .check(jsonPath("$.konten[0].iban").exists().saveAs("iban")))
                .pause(Duration.ofSeconds(1))
                .exec(http(UMSAETZE)
                        .get("/api/konten/#{iban}/umsaetze")
                        .queryParam("seite", "1")
                        .queryParam("seitengroesse", "20")
                        .check(status().is(200))
                        .check(jsonPath("$.gesamt").exists()));

        setUp(
                besuch.injectOpen(
                        rampUsersPerSec(1).to(20).during(Duration.ofSeconds(30)),
                        constantUsersPerSec(20).during(Duration.ofMinutes(2))
                )
        )
        .maxDuration(Duration.ofMinutes(4))
        .protocols(protokoll)
        .assertions(
                details(ANMELDUNG).responseTime().percentile(95.0).lt(500),
                details(KONTEN).responseTime().percentile(95.0).lt(500),
                details(UMSAETZE).responseTime().percentile(95.0).lt(500),
                details(ANMELDUNG).failedRequests().percent().lt(0.5),
                details(KONTEN).failedRequests().percent().lt(0.5),
                details(UMSAETZE).failedRequests().percent().lt(0.5)
        );
    }
}
