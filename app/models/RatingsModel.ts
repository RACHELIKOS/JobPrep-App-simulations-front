export interface Rating {
  simulationId: string;
  // userID: string; // Foreign Key to Users table
  // expertID: string; // Foreign Key to Experts table
  rating: number; // Rating value between 1 to 5
  fidbek: string; // Text of the review
}