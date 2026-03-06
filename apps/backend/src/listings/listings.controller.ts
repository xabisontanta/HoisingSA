import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { ListingsService } from "./listings.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import {
  createListingSchema,
  updateListingSchema,
  searchParamsSchema,
  SOUTH_AFRICAN_PROVINCES,
} from "@housing-listings/shared";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";

@ApiTags("listings")
@Controller("listings")
export class ListingsController {
  constructor(private listingsService: ListingsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create a new listing" })
  @ApiResponse({ status: 201, description: "Listing created successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  async create(
    @Request() req: any,
    @Body(new ZodValidationPipe(createListingSchema)) createData: any,
  ) {
    const listing = await this.listingsService.create(
      req.user.landlord.id,
      createData,
    );
    return {
      success: true,
      data: listing,
      message: "Listing created successfully",
    };
  }

  @Get()
  @ApiOperation({ summary: "Get all published listings" })
  @ApiResponse({ status: 200, description: "Listings retrieved successfully" })
  async findAll(@Query() query: any) {
    const q: any = { ...query };
    const asNum = (v: any) => (v === undefined ? undefined : Number(v));
    const asBool = (v: any) => {
      if (typeof v === "boolean") return v;
      if (typeof v !== "string") return undefined;
      if (v.toLowerCase() === "true") return true;
      if (v.toLowerCase() === "false") return false;
      return undefined;
    };
    const numericKeys = [
      "minRent",
      "maxRent",
      "latitude",
      "longitude",
      "radius",
      "north",
      "south",
      "east",
      "west",
      "page",
      "limit",
      "bedrooms",
      "bathrooms",
    ];
    const booleanKeys = ["hasElectricity", "hasWater", "hasParking"];

    if (!q.listingType && q.type) q.listingType = q.type;
    if (!q.minRent && q.minPrice) q.minRent = q.minPrice;
    if (!q.maxRent && q.maxPrice) q.maxRent = q.maxPrice;

    if (q.location && !q.city && !q.province) {
      if (SOUTH_AFRICAN_PROVINCES.includes(q.location)) q.province = q.location;
      else q.city = q.location;
    }

    for (const k of numericKeys) {
      if (q[k] !== undefined && q[k] !== null && q[k] !== "")
        q[k] = asNum(q[k]);
    }
    for (const k of booleanKeys) {
      if (q[k] !== undefined && q[k] !== null && q[k] !== "")
        q[k] = asBool(q[k]);
    }
    if (typeof q.listingType === "string") q.listingType = [q.listingType];
    if (Array.isArray(q.listingType)) {
      q.listingType = q.listingType.flatMap((t: string) =>
        t === "FLAT" ? ["FLAT", "APARTMENT"] : [t],
      );
    }
    const searchParams = searchParamsSchema.parse(q);
    const result = await this.listingsService.findAll(searchParams);

    return {
      success: true,
      data: result.listings,
      meta: {
        page: result.page,
        limit: searchParams.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    };
  }

  @Get("my-listings")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get current user listings" })
  @ApiResponse({
    status: 200,
    description: "User listings retrieved successfully",
  })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  async findMyListings(@Request() req: any) {
    const listings = await this.listingsService.findByLandlord(
      req.user.landlord.id,
    );
    return {
      success: true,
      data: listings,
    };
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a specific listing" })
  @ApiResponse({ status: 200, description: "Listing retrieved successfully" })
  @ApiResponse({ status: 404, description: "Listing not found" })
  async findOne(@Param("id") id: string) {
    const listing = await this.listingsService.findOne(id);
    return {
      success: true,
      data: listing,
    };
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update a listing" })
  @ApiResponse({ status: 200, description: "Listing updated successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden - not your listing" })
  @ApiResponse({ status: 404, description: "Listing not found" })
  async update(
    @Param("id") id: string,
    @Request() req: any,
    @Body(new ZodValidationPipe(updateListingSchema)) updateData: any,
  ) {
    const listing = await this.listingsService.update(
      id,
      req.user.landlord.id,
      updateData,
    );
    return {
      success: true,
      data: listing,
      message: "Listing updated successfully",
    };
  }

  @Post(":id/publish")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Publish a listing" })
  @ApiResponse({ status: 200, description: "Listing published successfully" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden - not your listing" })
  @ApiResponse({ status: 404, description: "Listing not found" })
  async publish(@Param("id") id: string, @Request() req: any) {
    const listing = await this.listingsService.publish(
      id,
      req.user.landlord.id,
    );
    return {
      success: true,
      data: listing,
      message: "Listing published successfully",
    };
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete a listing" })
  @ApiResponse({ status: 200, description: "Listing deleted successfully" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden - not your listing" })
  @ApiResponse({ status: 404, description: "Listing not found" })
  async remove(@Param("id") id: string, @Request() req: any) {
    await this.listingsService.remove(id, req.user.landlord.id);
    return {
      success: true,
      message: "Listing deleted successfully",
    };
  }
}
