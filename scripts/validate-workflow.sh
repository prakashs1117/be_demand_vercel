#!/bin/bash

##############################################################################
# Development Workflow Validator
#
# This script enforces the mandatory workflow:
# 1. JSDoc Comments (Code Documentation)
# 2. Swagger/OpenAPI Documentation
# 3. Unit Tests
#
# Usage: ./scripts/validate-workflow.sh [--stage all|jsdoc|swagger|tests]
##############################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
STAGE="${1:-all}"
ERRORS=0
WARNINGS=0

# Utility functions
print_header() {
    echo -e "\n${BLUE}════════════════════════════════════════════════════════════${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}════════════════════════════════════════════════════════════${NC}\n"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
    ((ERRORS++))
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
    ((WARNINGS++))
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

# Stage 1: Validate JSDoc Comments
validate_jsdoc() {
    print_header "Stage 1: JSDoc Validation"

    local files=$(find src -name "*.ts" -not -path "*/node_modules/*" -not -path "*/__tests__/*" | head -20)
    local missing_jsdoc=0

    echo "Checking JSDoc comments in TypeScript files..."

    for file in $files; do
        # Check for functions without JSDoc
        if grep -E "^\s*(export\s+)?(async\s+)?(function|const|class|public|private|protected)" "$file" > /dev/null; then
            # Simple check: look for /** comments before functions
            if ! grep -B1 "^\s*(export\s+)?(async\s+)?(function|const)" "$file" | grep -q "/\*\*"; then
                print_warning "Possible missing JSDoc in: $file"
                ((missing_jsdoc++))
            fi
        fi
    done

    if [ $missing_jsdoc -eq 0 ]; then
        print_success "JSDoc comments look good"
    else
        print_warning "Found $missing_jsdoc files with potentially missing JSDoc"
    fi
}

# Stage 2: Validate Swagger Documentation
validate_swagger() {
    print_header "Stage 2: Swagger Documentation Validation"

    # Check if swagger files exist
    if [ -f "src/swagger/swagger.json" ] || [ -f "swagger.yaml" ] || [ -f "swagger.json" ]; then
        print_success "Swagger documentation file found"

        # Check for basic API endpoints documentation
        local endpoint_count=$(grep -c "@swagger" src/modules/*/routes/*.ts 2>/dev/null || echo 0)
        if [ "$endpoint_count" -gt 0 ]; then
            print_success "Found $endpoint_count Swagger annotations"
        else
            print_warning "No Swagger annotations found in route files"
        fi
    else
        print_warning "Swagger documentation file not found"
        print_info "Run 'npm run swagger' to generate Swagger documentation"
    fi
}

# Stage 3: Validate Unit Tests
validate_tests() {
    print_header "Stage 3: Unit Test Validation"

    print_info "Running Jest tests..."

    if npm test -- --passWithNoTests --coverage 2>&1 | tee /tmp/test-output.txt; then
        print_success "All tests passed"

        # Extract coverage summary
        if grep -q "PASS\|FAIL" /tmp/test-output.txt; then
            print_info "Test execution completed successfully"
        fi
    else
        print_error "Tests failed - see output above"
        return 1
    fi
}

# Stage 4: Validate TypeScript Compilation
validate_typescript() {
    print_header "Stage 4: TypeScript Compilation Check"

    if npx tsc --noEmit 2>&1; then
        print_success "TypeScript compilation successful"
    else
        print_error "TypeScript compilation failed"
        return 1
    fi
}

# Summary Report
print_summary() {
    print_header "Validation Summary"

    if [ $ERRORS -eq 0 ]; then
        echo -e "${GREEN}✓ All validations passed!${NC}"
        echo -e "${GREEN}✓ Workflow compliance verified${NC}"
        return 0
    else
        echo -e "${RED}✗ Found $ERRORS error(s)${NC}"
        echo -e "${YELLOW}⚠ Found $WARNINGS warning(s)${NC}"
        return 1
    fi
}

# Main execution
main() {
    print_header "Development Workflow Validator"
    echo "Stage: $STAGE"
    echo "Validating mandatory workflow implementation..."

    case $STAGE in
        jsdoc)
            validate_jsdoc
            ;;
        swagger)
            validate_swagger
            ;;
        tests)
            validate_tests
            validate_typescript
            ;;
        all)
            validate_jsdoc
            validate_swagger
            validate_tests
            validate_typescript
            ;;
        *)
            echo "Unknown stage: $STAGE"
            echo "Usage: $0 [all|jsdoc|swagger|tests]"
            exit 1
            ;;
    esac

    print_summary
}

# Run main function
main "$@"
