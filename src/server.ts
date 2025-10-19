import { createApp } from './app';
import { connectDatabase } from './config/database';
import { config } from './config/config';

const startServer = async (): Promise<void> => {
  try {
    // Connect to database
    await connectDatabase();

    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(config.server.port, '0.0.0.0', () => {
      console.log(`
🚀 EventSphere API Server Started Successfully!

📊 Server Information:
   • Port: ${config.server.port}
   • Environment: ${config.server.nodeEnv}
   • Host: 0.0.0.0 (accessible from any host)

🔗 API Endpoints:
   • Health Check: http://localhost:${config.server.port}/api/health
   • Authentication: http://localhost:${config.server.port}/api/auth
   • Events: http://localhost:${config.server.port}/api/events
   • Bookings: http://localhost:${config.server.port}/api/bookings

📚 Documentation:
   • Root: http://localhost:${config.server.port}/
   
🛡️  Security Features:
   • JWT Authentication
   • Rate Limiting
   • Input Validation
   • CORS Protection
   • Helmet Security Headers

Ready to handle requests! 🎉
      `);
    });

    // Graceful shutdown
    const gracefulShutdown = (signal: string) => {
      console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);
      
      server.close(async () => {
        console.log('✅ HTTP server closed');
        
        try {
          const { disconnectDatabase } = await import('./config/database');
          await disconnectDatabase();
          console.log('✅ Database connection closed');
          process.exit(0);
        } catch (error) {
          console.error('❌ Error during shutdown:', error);
          process.exit(1);
        }
      });
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();