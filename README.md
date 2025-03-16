# Poker Hand History Tracker

A web application for recording, reviewing, sharing, and analyzing poker hand histories.

## Features

- Record detailed poker hand histories
- Review past hands with card graphics and action history
- Add private notes to your hands
- Share hands with unique links for community feedback
- Filter hands by various criteria (position, stake, flop texture, etc.)
- Responsive design for desktop and mobile

## Tech Stack

### Frontend
- React with TypeScript
- Tailwind CSS for styling
- React Router for navigation
- Axios for API communication

### Backend
- Python with FastAPI
- PostgreSQL database
- SQLAlchemy ORM
- Pydantic for data validation

## Prerequisites

- Docker and Docker Compose

## Installation and Setup

1. Clone the repository
   ```bash
   git clone https://github.com/yourusername/poker-hand-history.git
   cd poker-hand-history
   ```

2. Start the application using Docker Compose
   ```bash
   docker-compose up
   ```

3. Access the application
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

## Development

### Backend

The backend API is built with FastAPI and provides the following endpoints:

- `POST /api/hands/` - Create a new hand
- `GET /api/hands/` - Get all hands (with filtering)
- `GET /api/hands/{id}` - Get a specific hand
- `PUT /api/hands/{id}` - Update a hand
- `DELETE /api/hands/{id}` - Delete a hand
- `POST /api/hands/{id}/comments` - Add a comment to a hand
- `GET /api/hands/{id}/comments` - Get comments for a hand
- `POST /api/share/{hand_id}/share` - Create a share link
- `GET /api/share/{share_token}` - Get a shared hand

### Frontend

The frontend is organized into components and pages:

- **Components**: Reusable UI elements (Card, HandSummary, HandForm, etc.)
- **Pages**: Application routes (Dashboard, HandsList, HandDetail, etc.)
- **Services**: API communication layer
- **Types**: TypeScript type definitions
- **Utils**: Helper functions and utilities

## Future Enhancements

- Hand statistics and analysis
- Interactive hand replayer
- Multi-session tracking
- Advanced filtering options
- User authentication and roles

## License

[MIT](LICENSE)