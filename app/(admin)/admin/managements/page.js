"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Plus } from "lucide-react";
import { Trash } from "lucide-react";
import { supabase } from "@/lib/supabase/client";

export default function Page() {
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [countries, setCountries] = useState([]);

    const [newCategory, setNewCategory] = useState("");
    const [newBrand, setNewBrand] = useState("");
    const [newCountry, setNewCountry] = useState("");

    const [editing, setEditing] = useState(null);
    const [editingValue, setEditingValue] = useState("");
    const [error, setError] = useState("");

    const tableMap = useMemo(
        () => ({
            categories: {
                label: "Categories",
                placeholder: "Add Category",
                rows: categories,
                setRows: setCategories,
                newValue: newCategory,
                setNewValue: setNewCategory,
            },
            brands: {
                label: "Brands",
                placeholder: "Add Brand",
                rows: brands,
                setRows: setBrands,
                newValue: newBrand,
                setNewValue: setNewBrand,
            },
            shipping_countries: {
                label: "Country",
                placeholder: "Add Country",
                rows: countries,
                setRows: setCountries,
                newValue: newCountry,
                setNewValue: setNewCountry,
            },
        }),
        [brands, categories, countries, newBrand, newCategory, newCountry]
    );

    useEffect(() => {
        const load = async () => {
            setError("");
            const [catRes, brandRes, countryRes] = await Promise.all([
                supabase.from("categories").select("id,name").order("created_at", { ascending: false }),
                supabase.from("brands").select("id,name").order("created_at", { ascending: false }),
                supabase.from("shipping_countries").select("id,name").order("created_at", { ascending: false }),
            ]);

            if (catRes.error || brandRes.error || countryRes.error) {
                setError(
                    catRes.error?.message ||
                    brandRes.error?.message ||
                    countryRes.error?.message ||
                    "Failed to load data."
                );
                return;
            }

            setCategories(catRes.data || []);
            setBrands(brandRes.data || []);
            setCountries(countryRes.data || []);
        };

        load();
    }, []);

    const createRow = async (tableKey) => {
        setError("");
        const config = tableMap[tableKey];
        const name = config.newValue.trim();
        const slug = config.newValue.replace(/\s+/g, '-').toLowerCase();

        if (!name) return;

        const { data, error: insertError } = await supabase
            .from(tableKey)
            .insert({ name, slug })
            .select("id,name,slug")
            .single();

        if (insertError) {
            setError(insertError.message);
            return;
        }

        config.setRows((prev) => [data, ...prev]);
        config.setNewValue("");
    };

    const deleteRow = async (tableKey, id) => {
        setError("");
        const { error: deleteError } = await supabase.from(tableKey).delete().eq("id", id);
        if (deleteError) {
            setError(deleteError.message);
            return;
        }
        tableMap[tableKey].setRows((prev) => prev.filter((row) => row.id !== id));
    };

    const startEdit = (tableKey, row) => {
        setEditing({ tableKey, id: row.id });
        setEditingValue(row.name);
    };

    const commitEdit = async () => {
        if (!editing) return;
        const tableKey = editing.tableKey;
        const nextName = editingValue.trim();
        const nextSlug = editingValue.replace(/\s+/g, '-').toLowerCase();

        if (!nextName && nextSlug) {
            setEditing(null);
            setEditingValue("");
            return;
        }

        setError("");
        const { error: updateError } = await supabase
            .from(tableKey)
            .update({ name: nextName, slug: nextSlug })
            .eq("id", editing.id);

        if (updateError) {
            setError(updateError.message);
            return;
        }

        tableMap[tableKey].setRows((prev) =>
            prev.map((row) => (row.id === editing.id ? { ...row, name: nextName } : row))
        );
        setEditing(null);
        setEditingValue("");
    };

    const renderRowName = (tableKey, row) => {
        const isEditing = editing?.tableKey === tableKey && editing?.id === row.id;
        if (!isEditing) {
            return (
                <span
                    className="text-base cursor-text"
                    onDoubleClick={() => startEdit(tableKey, row)}
                    title="Double click to edit"
                >
                    {row.name}
                </span>
            );
        }

        return (
            <Input
                autoFocus
                value={editingValue}
                onChange={(event) => setEditingValue(event.target.value)}
                onBlur={commitEdit}
                onKeyDown={(event) => {
                    if (event.key === "Enter") {
                        event.preventDefault();
                        commitEdit();
                    }
                    if (event.key === "Escape") {
                        setEditing(null);
                        setEditingValue("");
                    }
                }}
            />
        );
    };

    return (
        <div>
            <h1 className="text-3xl">Info Managements</h1>
            <p>manage the fields like categories, brand and shipping contries.</p>
            {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}

            <div className="w-full grid grid-cols-1 md:grid-cols-3 mt-2 gap-3">
                {Object.entries(tableMap).map(([tableKey, config]) => (
                    <Card key={tableKey}>
                        <CardContent className="space-y-2">
                            <p className="text-lg">{config.label}</p>
                            <div>
                                <ButtonGroup className="w-full">
                                    <Input
                                        type="text"
                                        value={config.newValue}
                                        onChange={(event) => config.setNewValue(event.target.value)}
                                        placeholder={config.placeholder}
                                        onKeyDown={(event) => {
                                            if (event.key === "Enter") {
                                                event.preventDefault();
                                                createRow(tableKey);
                                            }
                                        }}
                                    />
                                    <Button size="icon" onClick={() => createRow(tableKey)}>
                                        <Plus />
                                    </Button>
                                </ButtonGroup>
                            </div>
                            <Separator />
                            <div className="space-y-2">
                                {config.rows.map((row) => (
                                    <div
                                        key={row.id}
                                        className="w-full flex justify-between items-center bg-muted p-1 rounded-md gap-2"
                                    >
                                        {renderRowName(tableKey, row)}
                                        <Button
                                            size="icon-sm"
                                            variant="destructive"
                                            onClick={() => deleteRow(tableKey, row.id)}
                                        >
                                            <Trash />
                                        </Button>
                                    </div>
                                ))}
                                {config.rows.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">No items yet.</p>
                                ) : null}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
