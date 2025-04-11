// /middlewares/authMiddleware.ts
import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

interface ExtendedRequest extends NextRequest {
  user?: {
    userId: number;
    email: string;
  };
}

export async function authMiddleware(
  req: ExtendedRequest,
  handler: (req: ExtendedRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    // Récupérer le token depuis les cookies
    const token = req.cookies.get('token')?.value;
    
    if (!token) {
      return NextResponse.json(
        { error: 'Authentification requise' },
        { status: 401 }
      );
    }
    
    // Vérifier le token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'your_jwt_secret_key'
    ) as {
      userId: number;
      email: string;
    };
    
    // Ajouter l'utilisateur à la requête
    req.user = decoded;
    
    // Poursuivre l'exécution du handler
    return handler(req);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return NextResponse.json(
      { error: 'Token invalide ou expiré' },
      { status: 401 }
    );
  }
}