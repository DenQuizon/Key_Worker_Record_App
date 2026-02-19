'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function FormPage() {
    const params = useParams();
    const router = useRouter();
    const { userId, month, year } = params;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState("health");
    const [formData, setFormData] = useState<any>({});

    useEffect(() => {
        if (userId && month && year) {
            fetchFormData();
        }
    }, [userId, month, year]);

    const fetchFormData = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/forms/${userId}/${month}/${year}`);
            if (res.data.found) {
                setFormData(res.data.data);
            } else {
                // Initialize empty form with passed params
                setFormData({
                    service_user_id: parseInt(userId as string),
                    month: month,
                    year: year,
                    form_month_year: `${month} ${year}`
                });

                // Try to fetch previous month's data to carry over? (Optional enhancement)
            }
        } catch (err) {
            console.error("Failed to fetch form", err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field: string, value: any) => {
        setFormData((prev: any) => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const res = await api.post('/forms', formData);
            if (res.data.success) {
                // If this was a new form, we might want to update the ID?
                // But generally just showing success is enough
                alert("Form saved successfully!");
            }
        } catch (err) {
            console.error(err);
            alert("Failed to save form.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-10 flex justify-center">Loading form data...</div>;
    }

    return (
        <div className="container mx-auto py-6 max-w-4xl">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Monthly Record: {month} {year}</h1>
                    <p className="text-slate-500">Service User ID: {userId}</p>
                </div>
                <div className="space-x-2">
                    <Button variant="outline" onClick={() => router.push('/')}>Back to Dashboard</Button>
                    <Button onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="health" className="w-full">
                <TabsList className="grid w-full grid-cols-5 mb-4">
                    <TabsTrigger value="health" activeValue={activeTab} onClick={() => setActiveTab("health")}>Health & Wellbeing</TabsTrigger>
                    <TabsTrigger value="daily" activeValue={activeTab} onClick={() => setActiveTab("daily")}>Daily Living</TabsTrigger>
                    <TabsTrigger value="finance" activeValue={activeTab} onClick={() => setActiveTab("finance")}>Finance</TabsTrigger>
                    <TabsTrigger value="care" activeValue={activeTab} onClick={() => setActiveTab("care")}>Care Docs</TabsTrigger>
                    <TabsTrigger value="review" activeValue={activeTab} onClick={() => setActiveTab("review")}>Review & Goals</TabsTrigger>
                </TabsList>

                {/* Health Tab */}
                <TabsContent value="health" activeValue={activeTab}>
                    <Card>
                        <CardHeader><CardTitle>Health & Physical Checks</CardTitle></CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Weight</Label>
                                    <Input
                                        value={formData.weight || ''}
                                        onChange={e => handleChange('weight', e.target.value)}
                                        placeholder="e.g. 70kg"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Blood Pressure</Label>
                                    <Input
                                        value={formData.bp || ''}
                                        onChange={e => handleChange('bp', e.target.value)}
                                        placeholder="e.g. 120/80"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Weight/BP Comments</Label>
                                <Textarea
                                    value={formData.weight_bp_comments || ''}
                                    onChange={e => handleChange('weight_bp_comments', e.target.value)}
                                />
                            </div>

                            <hr className="my-4" />

                            <div className="space-y-4">
                                <Label className="text-lg font-semibold">Checks</Label>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label>Nails Check</Label>
                                        <Input
                                            value={formData.nails_check || ''}
                                            onChange={e => handleChange('nails_check', e.target.value)}
                                            placeholder="Yes/No"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Date</Label>
                                        <Input
                                            value={formData.nails_date || ''}
                                            onChange={e => handleChange('nails_date', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Comments</Label>
                                        <Input
                                            value={formData.nails_comments || ''}
                                            onChange={e => handleChange('nails_comments', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label>Hair/feet Check</Label>
                                        <Input
                                            value={formData.hair_check || ''}
                                            onChange={e => handleChange('hair_check', e.target.value)}
                                            placeholder="Yes/No"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Date</Label>
                                        <Input
                                            value={formData.hair_date || ''}
                                            onChange={e => handleChange('hair_date', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Comments</Label>
                                        <Input
                                            value={formData.hair_comments || ''}
                                            onChange={e => handleChange('hair_comments', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            <hr className="my-4" />

                            <div className="space-y-2">
                                <Label>General Health Concerns</Label>
                                <Textarea
                                    value={formData.health_concerns || ''}
                                    onChange={e => handleChange('health_concerns', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Health Concerns Comments</Label>
                                <Textarea
                                    value={formData.health_concerns_comments || ''}
                                    onChange={e => handleChange('health_concerns_comments', e.target.value)}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Daily Living Tab */}
                <TabsContent value="daily" activeValue={activeTab}>
                    <Card>
                        <CardHeader><CardTitle>Daily Living & Personal Care</CardTitle></CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>MAR Sheets Check</Label>
                                    <Input
                                        value={formData.mar_sheets_check || ''}
                                        onChange={e => handleChange('mar_sheets_check', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Comments</Label>
                                    <Input
                                        value={formData.mar_sheets_comments || ''}
                                        onChange={e => handleChange('mar_sheets_comments', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Shopping (Toiletries)</Label>
                                <Input
                                    value={formData.shop_q1_toiletries || ''}
                                    onChange={e => handleChange('shop_q1_toiletries', e.target.value)}
                                />
                                <Label className="text-xs text-slate-500">Comments</Label>
                                <Input
                                    value={formData.shop_q1_comments || ''}
                                    onChange={e => handleChange('shop_q1_comments', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Shopping (Clothes)</Label>
                                <Input
                                    value={formData.shop_q2_clothes || ''}
                                    onChange={e => handleChange('shop_q2_clothes', e.target.value)}
                                />
                                <Label className="text-xs text-slate-500">Comments</Label>
                                <Input
                                    value={formData.shop_q2_comments || ''}
                                    onChange={e => handleChange('shop_q2_comments', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Shopping (Personal Items)</Label>
                                <Input
                                    value={formData.shop_q3_personal_items || ''}
                                    onChange={e => handleChange('shop_q3_personal_items', e.target.value)}
                                />
                                <Label className="text-xs text-slate-500">Comments</Label>
                                <Input
                                    value={formData.shop_q3_comments || ''}
                                    onChange={e => handleChange('shop_q3_comments', e.target.value)}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Finance Tab */}
                <TabsContent value="finance" activeValue={activeTab}>
                    <Card>
                        <CardHeader><CardTitle>Financial Records</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Cash Box Check</Label>
                                <Input
                                    value={formData.finance_cash_box || ''}
                                    onChange={e => handleChange('finance_cash_box', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Money Top Up</Label>
                                <Input
                                    value={formData.finance_top_up || ''}
                                    onChange={e => handleChange('finance_top_up', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Take out</Label>
                                <Input
                                    value={formData.finance_take_out || ''}
                                    onChange={e => handleChange('finance_take_out', e.target.value)}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Diary Entry Date/Time</Label>
                                    <Input
                                        value={formData.finance_diary_datetime || ''}
                                        onChange={e => handleChange('finance_diary_datetime', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Staff Name</Label>
                                    <Input
                                        value={formData.finance_diary_staff || ''}
                                        onChange={e => handleChange('finance_diary_staff', e.target.value)}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Care Docs Tab */}
                <TabsContent value="care" activeValue={activeTab}>
                    <Card>
                        <CardHeader><CardTitle>Care Documentation</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Contacts Sheet</Label>
                                    <Input value={formData.caredocs_contacts || ''} onChange={e => handleChange('caredocs_contacts', e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Care Plan</Label>
                                    <Input value={formData.caredocs_careplan || ''} onChange={e => handleChange('caredocs_careplan', e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Medication</Label>
                                    <Input value={formData.caredocs_meds || ''} onChange={e => handleChange('caredocs_meds', e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Body Map</Label>
                                    <Input value={formData.caredocs_bodymap || ''} onChange={e => handleChange('caredocs_bodymap', e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Charts</Label>
                                    <Input value={formData.caredocs_charts || ''} onChange={e => handleChange('caredocs_charts', e.target.value)} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Health Action Plan / Passport</Label>
                                <Input value={formData.health_plan_file || ''} onChange={e => handleChange('health_plan_file', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Actions Required</Label>
                                <Textarea value={formData.actions_required || ''} onChange={e => handleChange('actions_required', e.target.value)} />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Review Tab */}
                <TabsContent value="review" activeValue={activeTab}>
                    <Card>
                        <CardHeader><CardTitle>Monthly Review & Goals</CardTitle></CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label className="text-lg font-semibold">Family Communication</Label>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Made?</Label>
                                        <Input value={formData.family_comm_made || ''} onChange={e => handleChange('family_comm_made', e.target.value)} placeholder="Yes/No" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Date/Time</Label>
                                        <Input value={formData.family_comm_datetime || ''} onChange={e => handleChange('family_comm_datetime', e.target.value)} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Reason</Label>
                                    <Input value={formData.family_comm_reason || ''} onChange={e => handleChange('family_comm_reason', e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Issues Raised</Label>
                                    <Textarea value={formData.family_comm_issues || ''} onChange={e => handleChange('family_comm_issues', e.target.value)} />
                                </div>
                            </div>

                            <hr className="my-4" />

                            <div className="space-y-2">
                                <Label>Current Goal</Label>
                                <Textarea
                                    value={formData.current_goal || ''}
                                    onChange={e => handleChange('current_goal', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Progress on Last Goal</Label>
                                <Textarea
                                    value={formData.last_goal_progress || ''}
                                    onChange={e => handleChange('last_goal_progress', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Other Notes</Label>
                                <Textarea value={formData.other_notes || ''} onChange={e => handleChange('other_notes', e.target.value)} />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
