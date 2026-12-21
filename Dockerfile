# ---- Stage 1: build the jar with the full JDK + Maven wrapper ----
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY src/ src/
RUN ./mvnw -B -q package -DskipTests

# ---- Stage 2: run it on a much smaller JRE-only image ----
FROM eclipse-temurin:25-jre
WORKDIR /app
RUN useradd --system --create-home artvault
COPY --from=build /app/target/*.jar app.jar
USER artvault
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
