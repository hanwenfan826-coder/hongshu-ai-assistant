import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

public class RunSql {
  public static void main(String[] args) throws Exception {
    if (args.length != 1) throw new IllegalArgumentException("Usage: RunSql <sql-file>");

    String host = requireEnv("PGHOST");
    String port = requireEnv("PGPORT");
    String database = requireEnv("PGDATABASE");
    String user = requireEnv("PGUSER");
    String password = requireEnv("PGPASSWORD");
    String sql = Files.readString(Path.of(args[0]));
    String jdbcUrl = "jdbc:postgresql://" + host + ":" + port + "/" + database + "?sslmode=require";

    Class.forName("org.postgresql.Driver");
    try (Connection connection = DriverManager.getConnection(jdbcUrl, user, password);
         Statement statement = connection.createStatement()) {
      connection.setAutoCommit(false);
      try {
        statement.execute(sql);
        connection.commit();
        System.out.println("SQL migration completed.");
      } catch (Exception error) {
        connection.rollback();
        throw error;
      }
    }
  }

  private static String requireEnv(String name) {
    String value = System.getenv(name);
    if (value == null || value.isBlank()) throw new IllegalStateException(name + " is required");
    return value;
  }
}
