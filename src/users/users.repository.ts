import { Injectable } from "@nestjs/common";
import type { User } from "./user.interface.js";

 @Injectable()
 export class UsersRepository {
    private users : User[] = [];

    findAll(): User[]{
        return this.users;
    }

    findByEmail(email:string): User | undefined {
        return this.users.find((user)=>user.email === email);
    }

    findById(id:string): User | undefined {
        return this.users.find((user)=>user.id === id);
    }

    create(user:User): User {
        this.users.push(user);
        return user;
    }
 }