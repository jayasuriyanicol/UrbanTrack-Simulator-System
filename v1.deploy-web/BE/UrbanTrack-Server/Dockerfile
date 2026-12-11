FROM maven:3.9-eclipse-temurin-17 AS backend-build
WORKDIR /build
COPY BE/UrbanTrack-Server/pom.xml .
RUN mvn -q -DskipTests dependency:go-offline
COPY BE/UrbanTrack-Server/src ./src
RUN mvn -q -DskipTests package

FROM debian:bookworm-slim AS engine-build
RUN apt-get update && apt-get install -y --no-install-recommends git cmake g++ make nlohmann-json3-dev libcurl4-openssl-dev libssl-dev ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /engine
COPY UrbanTrack-Engine/ .
RUN cmake -S . -B build -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF \
    && cmake --build build --target UrbanTrackSim -j "$(nproc)"

FROM eclipse-temurin:17-jre-jammy
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates libcurl4 libssl3 \
    && rm -rf /var/lib/apt/lists/* \
    && useradd -r -u 10001 -g nogroup urbantrack
WORKDIR /app
COPY --from=backend-build /build/target/UrbanTrack-Server-*.jar app.jar
COPY --from=engine-build /engine/build/UrbanTrackSim /opt/urbantrack-engine/UrbanTrackSim
COPY --from=engine-build /engine/data /opt/urbantrack-engine/data
RUN chown -R urbantrack:nogroup /app /opt/urbantrack-engine
USER urbantrack
ENV PORT=8080 SIMULATORE_PATH=/opt/urbantrack-engine
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=45s --retries=3 CMD bash -c 'echo > /dev/tcp/127.0.0.1/8080'
ENTRYPOINT ["java","-jar","/app/app.jar"]
