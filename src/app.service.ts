import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      service: 'b2b-healthcare-api',
      status: 'ok',
    };
  }
}
