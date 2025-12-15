package au.edu.rmit.sept.webapp.DataBase;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
public class H2DataBaseConnection {
    private static final String JDBC_URL = "jdbc:h2:file:/tmp/demodb";
    private static final String JDBC_USER = "sa";
    private static final String JDBC_PASSWORD = "password";
    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(JDBC_URL, JDBC_USER, JDBC_PASSWORD);
    }
}
