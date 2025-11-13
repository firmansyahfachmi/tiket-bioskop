export type User = {
  id: string
  email: string
  password: string
  name?: string
  role?: 'customer' | 'admin'
}


export type AppState = {
  users: User[]
}