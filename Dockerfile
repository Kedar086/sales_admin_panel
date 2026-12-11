# Use a lightweight base image
FROM node:18-alpine

# Set the working directory
WORKDIR /usr/src/app

# Copy only package.json and package-lock.json first to leverage Docker cache
COPY package*.json ./

# Install dependencies
RUN npm i

# Copy the rest of the application code
COPY . .

# Expose the application port
EXPOSE 3000

# Define the command to run your application
CMD [ "npm", "start" ]

