'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormData } from '@/app/forms/[userId]/[month]/[year]/page';

interface Props {
    data: FormData;
    updateField: (field: keyof FormData, value: any) => void;
}

export default function ShoppingTab({ data, updateField }: Props) {
    return (
        <Card>
            <CardHeader><CardTitle>Personal Shopping</CardTitle></CardHeader>
            <CardContent className="space-y-6">
                {[
                    { q: "1) Do I have enough toiletries?", field: 'shop_q1' },
                    { q: "2) Are all my clothes and shoes in good repair?", field: 'shop_q2' },
                    { q: "3) Do I need to or would I like to buy any personal items?", field: 'shop_q3' },
                ].map((item, i) => (
                    <div key={i} className="space-y-3 pb-4 border-b last:border-0">
                        <div className="flex items-center justify-between">
                            <Label>{item.q}</Label>
                            <div className="flex items-center gap-4">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="radio"
                                        //@ts-ignore
                                        checked={data[`${item.field}_toiletries` as any] === 'Yes' || data[`${item.field}_clothes` as any] === 'Yes' || data[`${item.field}_personal_items` as any] === 'Yes'}
                                        //@ts-ignore 
                                        onChange={() => updateField(`${item.field}_${i === 0 ? 'toiletries' : i === 1 ? 'clothes' : 'personal_items'}`, 'Yes')}
                                    /> Yes
                                </label>
                                <label className="flex items-center gap-2">
                                    <input
                                        type="radio"
                                        //@ts-ignore
                                        checked={data[`${item.field}_${i === 0 ? 'toiletries' : i === 1 ? 'clothes' : 'personal_items'}` as any] === 'No'}
                                        //@ts-ignore
                                        onChange={() => updateField(`${item.field}_${i === 0 ? 'toiletries' : i === 1 ? 'clothes' : 'personal_items'}`, 'No')}
                                    /> No
                                </label>
                            </div>
                        </div>
                        <Input
                            placeholder="Comments"
                            //@ts-ignore
                            value={data[`${item.field}_comments`] || ''}
                            //@ts-ignore
                            onChange={e => updateField(`${item.field}_comments`, e.target.value)}
                        />
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
