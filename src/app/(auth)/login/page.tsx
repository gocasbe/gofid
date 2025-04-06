"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {  toast } from "sonner";
import { useRouter } from "next/navigation";
const loginSchema = z.object({
    email: z.string().email("Email invalide"),
    password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères"),
});

export default function LoginPage() {
    const form = useForm<z.infer<typeof loginSchema>>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });
    const router = useRouter();

    const onSubmit = async (values: z.infer<typeof loginSchema>) => {
        console.log(values);
        // TODO: Implement login logic
        // push ver sle dashborad
        toast.success("Connexion réussie !");
        router.push("/dashboard");
        
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white flex items-center justify-center px-6">
            <div className="w-full max-w-md bg-gray-800 p-8 rounded-xl shadow-lg">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold mb-2">Connexion</h1>
                    <p className="text-gray-400">
                        Connectez-vous à votre compte GoFid
                    </p>
                </div>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="email@exemple.com"
                                            {...field}
                                            className="bg-gray-700 text-white"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Mot de passe</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="password"
                                            {...field}
                                            className="bg-gray-700 text-white"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-blue-700 text-lg font-medium rounded-full transition"
                        >
                            Se connecter
                        </Button>
                    </form>
                </Form>
                <div className="mt-6 text-center">
                    <Link
                        href="/forgot-password"
                        className="text-sm text-gray-400 hover:text-blue-400"
                    >
                        Mot de passe oublié ?
                    </Link>
                    <p className="text-sm text-gray-400 mt-4">
                        Pas encore de compte ?{" "}
                        <Link href="/register" className="text-blue-400 hover:underline">
                            S'inscrire
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}