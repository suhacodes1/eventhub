package au.edu.rmit.sept.webapp;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class H2TestDatabaseConnection {
    private static final String JDBC_URL = "jdbc:h2:mem:testdb;DVB_CLOSE_DELAY=-1";
    private static final String JDBC_USER = "sa";
    private static final String JDBC_PASSWORD = "password";

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(JDBC_URL, JDBC_USER, JDBC_PASSWORD);
    }
}
