import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }



   @Get("/test")
  Test(): any {
    let obj = {
      name: "Ali"
    };
   
    return  obj;
  }
}
