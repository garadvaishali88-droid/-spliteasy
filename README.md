# SplitEasy – Hostel Mess Expense Tracker

SplitEasy is a MERN stack application that helps hostel students
manage friends and track shared mess expenses.

## Tech Stack
- React.js
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose

## Project Structure

- client/ – React frontend
- server/ – Express backend and MongoDB models

## Prerequisites
- Node.js
- MongoDB Atlas account

## Frontend Setup

cd client
npm install
npm run dev

## Backend Setup

cd server
npm install

Create a .env file inside the server folder:

MONGO_URI=your_mongodb_connection_string
PORT=5000

Start the backend:

node server.js

## API Endpoints

### People
- GET /api/people
- POST /api/people
- DELETE /api/people/:id

### Expenses
- GET /api/expenses
- POST /api/expenses
- PUT /api/expenses/:id
- DELETE /api/expenses/:id

## Features
- Add and remove friends
- Add, edit and delete expenses
- Track shared expenses
- Store data in MongoDB Atlas
- Data persists after refreshing the page