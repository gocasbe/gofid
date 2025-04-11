import { NextRequest, NextResponse } from 'next/server';
import { z, ZodSchema } from 'zod';

export const validateMiddleware = (schema: ZodSchema) => {
  return async (req: NextRequest) => {
    try {
      const body = await req.json();
      schema.parse(body);
      return NextResponse.next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json(
          {
            success: false,
            message: 'Validation failed',
            errors: error.errors
          },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { success: false, message: 'Invalid request' },
        { status: 400 }
      );
    }
  };
};